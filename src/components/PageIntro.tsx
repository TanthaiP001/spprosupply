interface PageIntroProps {
  title: string;
  description?: string;
}

export default function PageIntro({ title, description }: PageIntroProps) {
  return (
    <div className="border-b border-green-900/10 bg-white">
      <div className="container-custom py-8 md:py-11">
        <h1 className="text-balance text-3xl font-bold tracking-tight text-green-950 md:text-4xl">
          {title}
        </h1>
        {description && (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-[#3d4d42]">{description}</p>
        )}
      </div>
    </div>
  );
}
