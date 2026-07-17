import logoAE from '../../assets/images/LogoAE.png';

export function AgriEnvexMark({ className = '' }) {
  return (
    <svg
      className={`agrienvex-mark ${className}`}
      viewBox="305 330 195 255"
      aria-hidden="true"
      focusable="false"
    >
      <image
        href={logoAE}
        x="0"
        y="0"
        width="1536"
        height="1024"
      />
    </svg>
  );
}


export default function Logo({ compact = false }) {
  return (
    <div
      className={`brand ${
        compact ? 'brand--compact' : ''
      }`}
    >
      <svg
        className="brand__image"
        viewBox="300 330 900 255"
        role="img"
        aria-label="AgriEnvex"
      >
        <image
          href={logoAE}
          x="0"
          y="0"
          width="1536"
          height="1024"
        />
      </svg>

    </div>
  );
}