const IMAGES = {
  doc: new URL("../../assets/lander/documents.png", import.meta.url).href,
  read: new URL("../../assets/lander/reading.png", import.meta.url).href,
  doc_dark: new URL("../../assets/lander/documents-dark.png", import.meta.url).href,
  read_dark: new URL("../../assets/lander/reading-dark.png", import.meta.url).href,
};

function Heroes() {
  return (
    <div className="flex flex-col items-center justify-center max-w-5xl mt-8">
      <div className="flex items-center gap-6">
        <div className="relative w-[280px] h-[280px] sm:w-[320px] sm:h-[360px] md:h-[380px] md:w-[380px] animate-float">
          <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-violet-500/10 rounded-3xl blur-3xl -z-10" />
          <img
            src={IMAGES.doc}
            className="object-contain dark:hidden drop-shadow-2xl"
            alt="documents"
          />
          <img
            src={IMAGES.doc_dark}
            className="object-contain hidden dark:block drop-shadow-2xl"
            alt="documents"
          />
        </div>
        <div className="relative h-[380px] w-[380px] hidden md:block animate-float-delayed">
          <div className="absolute inset-0 bg-gradient-to-br from-violet-500/10 to-purple-500/10 rounded-3xl blur-3xl -z-10" />
          <img
            src={IMAGES.read}
            className="object-contain dark:hidden drop-shadow-2xl"
            alt="Reading"
          />
          <img
            src={IMAGES.read_dark}
            className="object-contain hidden dark:block drop-shadow-2xl"
            alt="Reading"
          />
        </div>
      </div>
    </div>
  );
}

export default Heroes;
