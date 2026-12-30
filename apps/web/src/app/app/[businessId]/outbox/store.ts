import { type OutboxItem, type Receipt, type Sent, withRenames } from "./item";

export type OutboxStore = {
  all: () => Promise<OutboxItem[]>;
  put: (item: OutboxItem) => Promise<void>;
  remove: (id: string) => Promise<void>;
  finish: (item: OutboxItem, receipt: Receipt) => Promise<void>;
};

const table = "outbox";
const channel = "bloque-outbox";
const here = Math.random();

function open() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open("bloque", 1);
    request.onupgradeneeded = () => request.result.createObjectStore(table, { keyPath: "id" }).createIndex("owner", "owner");
    request.onsuccess = () => {
      request.result.onversionchange = () => request.result.close();
      resolve(request.result);
    };
    request.onerror = () => reject(request.error);
  });
}

async function change<Value>(
  mode: IDBTransactionMode,
  work: (items: IDBObjectStore, done: (value: Value) => void) => void,
) {
  const database = await open();
  try {
    return await new Promise<Value | undefined>((resolve, reject) => {
      const transaction = database.transaction(table, mode, { durability: "strict" });
      let value: Value | undefined;
      transaction.oncomplete = () => resolve(value);
      transaction.onabort = () => reject(transaction.error);
      work(transaction.objectStore(table), (result) => (value = result));
    });
  } finally {
    database.close();
  }
}

function announce(sent: Sent | null = null) {
  const line = new BroadcastChannel(channel);
  line.postMessage({ from: here, sent });
  line.close();
}

export function onOutboxChange(listener: (sentElsewhere: Sent | null) => void) {
  if (typeof BroadcastChannel === "undefined") return () => {};
  const line = new BroadcastChannel(channel);
  line.onmessage = ({ data }) => listener(data.from === here ? null : data.sent);
  return () => line.close();
}

export function outboxOf(owner: string): OutboxStore {
  const read = (items: IDBObjectStore, done: (found: OutboxItem[]) => void) => {
    const request: IDBRequest<OutboxItem[]> = items.index("owner").getAll(owner);
    request.onsuccess = () => done(request.result);
  };

  return {
    all: async () => {
      const found = await change<OutboxItem[]>("readonly", read);
      return (found ?? []).sort((a, b) => a.savedAt - b.savedAt);
    },
    put: async (item) => {
      await change("readwrite", (items) => items.put(item));
      announce();
    },
    remove: async (id) => {
      await change("readwrite", (items) => items.delete(id));
      announce();
    },
    finish: async (item, { materials, savedAt }) => {
      await change("readwrite", (items) => {
        items.delete(item.id);
        read(items, (left) =>
          left.forEach((one) => {
            const renamed = withRenames(one, materials);
            if (renamed !== one) items.put(renamed);
          }),
        );
      });
      announce({ item: withRenames(item, materials), savedAt });
    },
  };
}

const isOwnedBy = (userId: string) => (item: OutboxItem) => item.owner.startsWith(`${userId}:`);

export async function countUnsent(userId: string) {
  const found = await change<OutboxItem[]>("readonly", (items, done) => {
    const request: IDBRequest<OutboxItem[]> = items.getAll();
    request.onsuccess = () => done(request.result);
  }).catch(() => []);
  return (found ?? []).filter(isOwnedBy(userId)).length;
}

export async function forgetUnsent(userId: string) {
  await change("readwrite", (items) => {
    const request: IDBRequest<OutboxItem[]> = items.getAll();
    request.onsuccess = () => request.result.filter(isOwnedBy(userId)).forEach(({ id }) => items.delete(id));
  });
  announce();
}
