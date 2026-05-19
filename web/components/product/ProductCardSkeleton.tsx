export default function ProductCardSkeleton() {
  return (
    <div className="animate-pulse">
      <div className="aspect-square rounded-2xl skeleton mb-3" />
      <div className="space-y-2">
        <div className="h-3 skeleton rounded w-1/4" />
        <div className="h-4 skeleton rounded w-3/4" />
        <div className="h-4 skeleton rounded w-1/2" />
        <div className="h-4 skeleton rounded w-1/4" />
      </div>
    </div>
  );
}
