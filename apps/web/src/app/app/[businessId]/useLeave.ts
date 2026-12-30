import { useRouter } from "next/navigation";
import type { Message } from "./notice";
import { useNotice } from "./useNotice";

export function useLeave() {
  const router = useRouter();
  const { show } = useNotice();

  return (path: string, messages: Message[]) => {
    show({ path, messages });
    router.push(path);
  };
}
