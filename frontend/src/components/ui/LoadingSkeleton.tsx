import Card from './Card';

interface LoadingSkeletonProps {
  type?: 'card' | 'chart' | 'map' | 'table' | 'form';
  count?: number;
}

export default function LoadingSkeleton({ type = 'card', count = 1 }: LoadingSkeletonProps) {
  const renderSkeleton = () => {
    switch (type) {
      case 'card':
        return (
          <Card variant="elevated" className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="w-10 h-10 rounded-lg bg-surface-container-high animate-pulse" />
              <div className="w-14 h-5 rounded-full bg-surface-container-high animate-pulse" />
            </div>
            <div className="h-4 w-24 rounded bg-surface-container-high animate-pulse mb-2" />
            <div className="h-8 w-32 rounded bg-surface-container-high animate-pulse" />
          </Card>
        );

      case 'chart':
        return (
          <Card variant="elevated" className="p-6">
            <div className="h-6 w-32 rounded bg-surface-container-high animate-pulse mb-2" />
            <div className="h-4 w-48 rounded bg-surface-container-high animate-pulse mb-6" />
            <div className="h-64 bg-surface-container-high rounded-lg animate-pulse" />
          </Card>
        );

      case 'map':
        return (
          <div className="h-[400px] bg-surface-container-high rounded-lg animate-pulse" />
        );

      case 'table':
        return (
          <Card variant="elevated" className="p-6">
            <div className="h-6 w-32 rounded bg-surface-container-high animate-pulse mb-4" />
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="h-12 bg-surface-container-high rounded-lg animate-pulse" />
              ))}
            </div>
          </Card>
        );

      case 'form':
        return (
          <Card variant="elevated" className="p-6">
            <div className="h-6 w-48 rounded bg-surface-container-high animate-pulse mb-6" />
            <div className="space-y-4">
              <div className="h-12 bg-surface-container-high rounded-lg animate-pulse" />
              <div className="h-12 bg-surface-container-high rounded-lg animate-pulse" />
              <div className="h-12 bg-surface-container-high rounded-lg animate-pulse" />
            </div>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <>
      {[...Array(count)].map((_, i) => (
        <div key={i} className="w-full">
          {renderSkeleton()}
        </div>
      ))}
    </>
  );
}
