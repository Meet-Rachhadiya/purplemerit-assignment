import brandMarkImg from '../../assets/figma/brand-mark.png';

interface BrandMarkProps {
  className?: string;
}

export function BrandMark({ className = '' }: BrandMarkProps) {
  return (
    <div className={`relative size-[72px] rounded-[36px] overflow-hidden shrink-0 ${className}`.trim()}>
      <img
        src={brandMarkImg}
        alt="Creators.app"
        className="size-full object-cover pointer-events-none select-none"
      />
    </div>
  );
}
