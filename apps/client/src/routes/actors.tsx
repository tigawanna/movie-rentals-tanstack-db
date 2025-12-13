import { createFileRoute } from '@tanstack/react-router';
import { useActors } from '../integrations/tanstack-db/hooks';

export const Route = createFileRoute('/actors')({ component: Actors })

function Actors() {
  const { data: actors, isLoading } = useActors();

  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Actors</h1>
        <p className="text-gray-600 mb-6">
          Browse our collection of {actors?.length || '...'} talented actors.
          Data is synced in real-time and available offline.
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {!isLoading && (
        <>
          {!actors || actors.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No actors found
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {actors.map((item: any) => (
                <div
                  key={item.actor.actorId}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <h3 className="text-xl font-semibold mb-2">
                    {item.actor.firstName} {item.actor.lastName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Actor ID: {item.actor.actorId}
                  </p>
                  <p className="text-xs text-gray-400 mt-2">
                    Last updated: {new Date(item.actor.lastUpdate).toLocaleDateString()}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!isLoading && actors && actors.length > 0 && (
        <div className="mt-8 text-center text-sm text-gray-500">
          Showing {actors.length} actor{actors.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
