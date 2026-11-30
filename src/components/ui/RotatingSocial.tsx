import React from 'react';
import styled from 'styled-components';

// 20 characters with trailing space so both "INSTAGRAM" words sit symmetrically (18deg step)
const DEFAULT_RING_TEXT = 'INSTAGRAM INSTAGRAM ';

interface RotatingSocialProps {
  /** Text repeated around the circular ring. */
  ringText?: string;
  /** Rendered diameter in pixels (scales cleanly from the 100px base). */
  size?: number;
  /** Optional link URL; omit when nested inside an outer anchor row. */
  href?: string;
  ariaLabel?: string;
  className?: string;
}

const RotatingSocial: React.FC<RotatingSocialProps> = ({
  ringText = DEFAULT_RING_TEXT,
  size = 100,
  href,
  ariaLabel = 'Instagram',
  className = '',
}) => {
  const chars = Array.from(ringText);
  const stepDeg = 360 / Math.max(chars.length, 1);
  const scale = size / 100;

  const content = (
    <>
      <span className="rotating-social__text" aria-hidden="true">
        {chars.map((char, index) => (
          <span
            key={`${index}-${char}`}
            style={{
              transform: `rotate(${(stepDeg * index).toFixed(2)}deg)`,
            }}
          >
            {char}
          </span>
        ))}
      </span>
      <span className="rotating-social__circle">
        <svg
          viewBox="0 0 16 16"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className="rotating-social__icon"
          width={25}
          aria-hidden="true"
        >
          <path
            d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334z"
            fill="currentColor"
          />
        </svg>
        <svg
          viewBox="0 0 16 16"
          fill="none"
          width={25}
          xmlns="http://www.w3.org/2000/svg"
          className="rotating-social__icon rotating-social__icon--copy"
          aria-hidden="true"
        >
          <path
            d="M8 0C5.829 0 5.556.01 4.703.048 3.85.088 3.269.222 2.76.42a3.917 3.917 0 0 0-1.417.923A3.927 3.927 0 0 0 .42 2.76C.222 3.268.087 3.85.048 4.7.01 5.555 0 5.827 0 8.001c0 2.172.01 2.444.048 3.297.04.852.174 1.433.372 1.942.205.526.478.972.923 1.417.444.445.89.719 1.416.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16s2.444-.01 3.298-.048c.851-.04 1.434-.174 1.943-.372a3.916 3.916 0 0 0 1.416-.923c.445-.445.718-.891.923-1.417.197-.509.332-1.09.372-1.942C15.99 10.445 16 10.173 16 8s-.01-2.445-.048-3.299c-.04-.851-.175-1.433-.372-1.941a3.926 3.926 0 0 0-.923-1.417A3.911 3.911 0 0 0 13.24.42c-.51-.198-1.092-.333-1.943-.372C10.443.01 10.172 0 7.998 0h.003zm-.717 1.442h.718c2.136 0 2.389.007 3.232.046.78.035 1.204.166 1.486.275.373.145.64.319.92.599.28.28.453.546.598.92.11.281.24.705.275 1.485.039.843.047 1.096.047 3.231s-.008 2.389-.047 3.232c-.035.78-.166 1.203-.275 1.485a2.47 2.47 0 0 1-.599.919c-.28.28-.546.453-.92.598-.28.11-.704.24-1.485.276-.843.038-1.096.047-3.232.047s-2.39-.009-3.233-.047c-.78-.036-1.203-.166-1.485-.276a2.478 2.478 0 0 1-.92-.598 2.48 2.48 0 0 1-.6-.92c-.109-.281-.24-.705-.275-1.485-.038-.843-.046-1.096-.046-3.233 0-2.136.008-2.388.046-3.231.036-.78.166-1.204.276-1.486.145-.373.319-.64.599-.92.28-.28.546-.453.92-.598.282-.11.705-.24 1.485-.276.738-.034 1.024-.044 2.515-.045v.002zm4.988 1.328a.96.96 0 1 0 0 1.92.96.96 0 0 0 0-1.92zm-4.27 1.122a4.109 4.109 0 1 0 0 8.217 4.109 4.109 0 0 0 0-8.217zm0 1.441a2.667 2.667 0 1 1 0 5.334 2.667 2.667 0 0 1 0-5.334z"
            fill="currentColor"
          />
        </svg>
      </span>
    </>
  );

  return (
    <StyledWrapper $size={size} $scale={scale} className={className}>
      {href ? (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className="rotating-social__btn"
        >
          {content}
        </a>
      ) : (
        <span className="rotating-social__btn">{content}</span>
      )}
    </StyledWrapper>
  );
};

const StyledWrapper = styled.div<{ $size: number; $scale: number }>`
  width: ${(p) => p.$size}px;
  height: ${(p) => p.$size}px;
  flex-shrink: 0;
  display: inline-block;
  position: relative;

  .rotating-social__btn {
    text-decoration: none;
    cursor: pointer;
    border: none;
    background: linear-gradient(
      45deg,
      #f09433 0%,
      #e6683c 25%,
      #dc2743 50%,
      #cc2366 75%,
      #bc1888 100%
    );
    color: #fff;
    width: 100px;
    height: 100px;
    border-radius: 50%;
    overflow: hidden;
    position: absolute;
    left: 50%;
    top: 50%;
    display: grid;
    place-content: center;
    transform: translate(-50%, -50%) scale(${(p) => p.$scale});
    transform-origin: center;
    transition:
      background 300ms ease,
      transform 220ms cubic-bezier(0.22, 1, 0.36, 1);
    font-weight: 700;
    font-size: 13px;
    line-height: 1;
    user-select: none;
  }

  .rotating-social__text {
    position: absolute;
    inset: 0;
    animation: rotating-social-spin 8s linear infinite;

    > span {
      position: absolute;
      inset: 7px;
      text-align: center;
    }
  }

  .rotating-social__circle {
    position: relative;
    width: 40px;
    height: 40px;
    overflow: hidden;
    background: #212121;
    color: #dc2743;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  .rotating-social__icon--copy {
    position: absolute;
    transform: translate(-150%, 150%);
  }

  .rotating-social__btn:hover,
  .social-row-link:hover & .rotating-social__btn {
    background: #000;
    transform: translate(-50%, -50%) scale(${(p) => (p.$scale * 1.06).toFixed(4)});
  }

  .rotating-social__btn:hover .rotating-social__icon,
  .social-row-link:hover & .rotating-social__icon {
    color: #fff;
  }

  .rotating-social__btn:hover .rotating-social__icon:first-child,
  .social-row-link:hover & .rotating-social__icon:first-child {
    transition: transform 0.3s ease-in-out;
    transform: translate(150%, -150%);
  }

  .rotating-social__btn:hover .rotating-social__icon--copy,
  .social-row-link:hover & .rotating-social__icon--copy {
    transition: transform 0.3s ease-in-out 0.1s;
    transform: translate(0);
  }

  .rotating-social__btn:active {
    transform: translate(-50%, -50%) scale(${(p) => (p.$scale * 0.95).toFixed(4)});
  }

  @keyframes rotating-social-spin {
    from {
      transform: rotate(0deg);
    }
    to {
      transform: rotate(360deg);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .rotating-social__text {
      animation: none;
    }
  }
`;

export default RotatingSocial;
