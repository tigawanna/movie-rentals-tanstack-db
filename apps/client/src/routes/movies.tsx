import { createFileRoute } from '@tanstack/react-router';
import { useFilms } from '../integrations/tanstack-db/hooks';

export const Route = createFileRoute('/movies')({ component: Movies })

function Movies() {
  const { data: films, isLoading } = useFilms();

  return (
    <div className="container mx-auto p-8">
      <div className="mb-8">
        <h1 className="text-4xl font-bold mb-4">Movies</h1>
        <p className="text-gray-600 mb-6">
          Explore our catalog of {films?.length || '...'} films.
          All data is cached locally for instant access and offline viewing.
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      )}

      {!isLoading && (
        <>
          {!films || films.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              No movies found
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {films.map((item: any) => (
                <div
                  key={item.film.filmId}
                  className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <h3 className="text-xl font-semibold mb-2 line-clamp-1">
                    {item.film.title}
                  </h3>
                  
                  {item.film.releaseYear && (
                    <p className="text-sm text-gray-500 mb-2">
                      Released: {item.film.releaseYear}
                    </p>
                  )}
                  
                  {item.film.description && (
                    <p className="text-sm text-gray-700 mb-3 line-clamp-3">
                      {item.film.description}
                    </p>
                  )}
                  
                  <div className="flex gap-2 flex-wrap mt-3">
                    {item.film.rating && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-700 text-xs rounded">
                        {item.film.rating}
                      </span>
                    )}
                    {item.film.length && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        {item.film.length} min
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-4 pt-4 border-t border-gray-200 flex justify-between text-xs text-gray-500">
                    <span>Rental: ${item.film.rentalRate}</span>
                    <span>{item.film.rentalDuration} days</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {!isLoading && films && films.length > 0 && (
        <div className="mt-8 text-center text-sm text-gray-500">
          Showing {films.length} film{films.length !== 1 ? 's' : ''}
        </div>
      )}
    </div>
  );
}
