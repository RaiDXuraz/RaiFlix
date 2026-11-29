export const metadata = { title: "DMCA / Contact" };

export default function DmcaPage() {
  return (
    <div className="wrap max-w-2xl py-8 text-sm text-soft">
      <h1 className="section-title mb-4 text-2xl text-ink">DMCA / Contact</h1>
      <p className="mb-3">
        This site does not host, store, or upload any video files. All streams are resolved at request time from publicly reachable third-party sources;
        we are not a party to the hosting of any copyrighted material.
      </p>
      <p className="mb-3">
        If you believe content accessible through this site infringes your copyright, please contact the upstream host of the material and/or send a notice
        to the operator with: identification of the work, the location (URL) on this site, your contact details, and a good-faith statement.
      </p>
      <p className="text-mute">Replace this page with your real contact address and DMCA agent details before launching publicly.</p>
    </div>
  );
}
