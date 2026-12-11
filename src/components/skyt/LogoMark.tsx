// The SKYT eye: two lids that draw an S. Lids take the text colour, the iris the accent.
const LID = "M98 14C78 0 53 -3 33 6C13 15 3 35 8 55C11 66 18 73 28 76C22 66 21 54 27 43C37 25 66 12 98 14Z";

export function LogoMark() {
  return (
    <svg className="sk-logo" viewBox="0 0 100 100" aria-hidden="true" focusable="false">
      <path d={LID} />
      <path d={LID} transform="rotate(180 50 50)" />
      <circle className="sk-logo__iris" cx="50" cy="50" r="20.5" />
      <circle className="sk-logo__shine" cx="43.4" cy="42.6" r="6" />
    </svg>
  );
}
