export function EmailText({ email }: { email: string }) {
  const [user, domain] = email.split("@");

  return (
    <>
      <span className="inline-block max-w-full">{user}</span>
      <span className="inline-block max-w-full">@{domain}</span>
    </>
  );
}
