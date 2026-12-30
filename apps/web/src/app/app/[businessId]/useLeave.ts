import { useRouter } from "next/navigation";
import type { Message } from "./notice";
import { useOutbox } from "./outbox/useOutbox";
import { openHere } from "./outbox/useWorkspace";
import { useNotice } from "./useNotice";

export function useLeave() {
  const router = useRouter();
  const { show } = useNotice();
  const { isDown } = useOutbox();

  return (path: string, messages: Message[]) => {
    if (messages.length > 0) show({ path, messages });
    if (isDown()) openHere(path);
    else router.push(path);
  };
}
