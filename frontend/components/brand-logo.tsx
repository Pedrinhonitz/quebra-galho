import Image from 'next/image';

type BrandLogoProps = {
  compact?: boolean;
};

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Image
      src="/brand/logo.png"
      alt="quebra-galho"
      width={compact ? 140 : 220}
      height={compact ? 56 : 88}
      priority
      className="h-auto w-auto max-w-full"
    />
  );
}
