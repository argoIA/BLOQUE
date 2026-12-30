type LinesProps = { text: string; className?: string };

export function Lines({ text, className = "mt-2" }: LinesProps) {
  return text.split("\n").map((line, index) => (
    <span key={index} className={`block first:mt-0 ${className}`}>
      {line}
    </span>
  ));
}
