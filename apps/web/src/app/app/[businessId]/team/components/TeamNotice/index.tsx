import { useEffect, useRef } from "react";
import { InlineMessage } from "@/components/InlineMessage";
import type { Notice } from "../../team";

export function TeamNotice({ notice }: { notice: Notice }) {
  const box = useRef<HTMLDivElement>(null);

  useEffect(() => box.current?.focus(), [notice]);

  return (
    <div ref={box} tabIndex={-1} className="mt-8 wrap-anywhere outline-none!">
      <InlineMessage tone={notice.tone} title={notice.title}>
        {notice.text}
      </InlineMessage>
    </div>
  );
}
