/**
 * Film-leader countdown (3, 2, 1), shown once per visit.
 * Runs in CSS alone, so it starts with the first paint and never waits for JavaScript.
 * The skip flag is a data attribute: React rewrites <html> class names when the page starts, which would drop a class.
 */
const skip = `try{var s=sessionStorage;if(s.getItem('seen')||matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.setAttribute('data-no-ld','');else s.setItem('seen','1')}catch(e){}`;

export default function Loader() {
  return (
    <>
      <script dangerouslySetInnerHTML={{ __html: skip }} />
      <div className="loader" aria-hidden="true">
        <div className="leader">
          <span className="sweep" />
          <span className="cross" />
          <span className="ld-ring r1" /><span className="ld-ring r2" />
          <b><i>3</i><i>2</i><i>1</i></b>
        </div>
        <span className="loader-cap mono">Tanvir Shuvo · Reel 2026</span>
      </div>
    </>
  );
}
