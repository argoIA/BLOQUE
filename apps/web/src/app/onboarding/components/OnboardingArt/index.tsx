import Image from "next/image";

export function OnboardingArt({ src, message }: { src: string; message: string }) {
  return (
    <div className="dot-grid order-first flex h-47.5 items-end justify-end pr-9 pb-5 lg:order-last lg:h-auto lg:flex-[520] lg:flex-col lg:items-stretch lg:justify-start lg:gap-10 lg:px-12 lg:py-10">
      <div className="flex items-center justify-center lg:flex-1">
        <Image
          src={src}
          alt=""
          width={256}
          height={430}
          loading="eager"
          className="h-33.5 w-auto lg:h-107.5"
        />
      </div>
      <p className="hidden max-w-110 font-display text-[1.75rem]/[2.125rem] font-semibold tracking-[-0.012em] [font-stretch:106%] lg:block">
        {message}
      </p>
    </div>
  );
}
