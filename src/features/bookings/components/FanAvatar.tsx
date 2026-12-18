import { useEffect, useState } from 'react';

interface FanAvatarProps {
  name: string;
  initials: string;
  className: string;
}

export function FanAvatar({ name, initials, className }: FanAvatarProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const imageSrc = `/avatar/${name.trim().toLowerCase().replace(/\s+/g, '-')}.png`;

  useEffect(() => setImageFailed(false), [imageSrc]);

  return (
    <span className={`${className} overflow-hidden`} aria-hidden="true">
      {imageFailed ? (
        initials
      ) : (
        <img
          src={imageSrc}
          alt=""
          className="size-full object-cover"
          onError={() => setImageFailed(true)}
        />
      )}
    </span>
  );
}
