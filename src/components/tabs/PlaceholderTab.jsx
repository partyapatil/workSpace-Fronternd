export default function PlaceholderTab({ title, description }) {
  return (
    <div className="border border-dashed border-line rounded-xl py-16 px-8 text-center">
      <h2 className="text-lg font-bold text-ink mb-2">{title}</h2>
      <p className="text-sm text-mist max-w-sm mx-auto">{description}</p>
    </div>
  );
}
