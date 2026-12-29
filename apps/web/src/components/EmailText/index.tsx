import { Fragment } from "react";

export function EmailText({ email }: { email: string }) {
  const [user = "", domain = ""] = email.split("@");

  return (
    <>
      <span className="inline-block max-w-full">{breakable(user)}</span>
      <span className="inline-block max-w-full">{breakable(`@${domain}`)}</span>
    </>
  );
}

function breakable(text: string) {
  return text.split(/(?<=[._-])/).map((part, index) => (
    <Fragment key={index}>
      {index > 0 && <wbr />}
      {part}
    </Fragment>
  ));
}
