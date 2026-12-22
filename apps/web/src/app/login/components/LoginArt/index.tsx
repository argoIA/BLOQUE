import Image from "next/image";

export function LoginArt() {
  return (
    <div className="dot-grid order-first flex min-h-56 flex-1 flex-col items-center gap-10 px-6 pt-18 pb-6 lg:order-last lg:flex-[520] lg:items-start lg:px-12 lg:py-10">
      <div className="relative w-full flex-1">
        <Image
          src="/brand/login-art.svg"
          alt=""
          fill
          loading="eager"
          className="m-auto max-h-70 object-contain lg:max-h-126"
        />
      </div>
      <p className="hidden max-w-110 font-display text-[1.75rem]/[2.125rem] font-semibold tracking-[-0.012em] [font-stretch:106%] lg:block">
        El primer bloque de un negocio exitoso son unas cuentas claras.
      </p>
    </div>
  );
}
