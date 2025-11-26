import Link from 'next/link';
import { Product, ApiResponse, Category } from '@/types/product';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';

async function getProducts(categoryId?: string): Promise<Product[]> {
  try {
    const url = categoryId
      ? `${API_URL}/products?categoryId=${categoryId}`
      : `${API_URL}/products`;

    const res = await fetch(url, { cache: 'no-store' });
    if (!res.ok) return [];
    const data: ApiResponse<Product[]> = await res.json();
    if (!data.success) return [];
    return data.data;
  } catch (error) {
    console.error('Error fetching products:', error);
    return [];
  }
}

async function getCategories(): Promise<Category[]> {
  try {
    const res = await fetch(`${API_URL}/categories`, { cache: 'no-store' });
    if (!res.ok) return [];
    const data: ApiResponse<Category[]> = await res.json();
    if (!data.success) return [];
    return data.data;
  } catch (error) {
    console.error('Error fetching categories:', error);
    return [];
  }
}

export default async function HomePage({
  // 👇 OJO: ahora es Promise
  searchParams,
}: {
  searchParams: Promise<{ categoryId?: string }>;
}) {
  // 👇 aquí lo “desempaquetamos”
  const params = await searchParams;
  const categoryId = params.categoryId;

  const [products, categories] = await Promise.all([
    getProducts(categoryId),
    getCategories(),
  ]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <h1 className="text-3xl font-bold text-gray-900 mb-4">Productos</h1>

      {/* Filtro por categorías */}
      <div className="mb-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className={`px-3 py-1 rounded-full border text-sm ${
            !categoryId
              ? 'bg-gray-900 text-white border-gray-900'
              : 'bg-white text-gray-700 border-gray-300'
          }`}
        >
          Todas
        </Link>

        {categories.map((cat) => (
          <Link
            key={cat.id}
            href={`/?categoryId=${cat.id}`}
            className={`px-3 py-1 rounded-full border text-sm ${
              categoryId === String(cat.id)
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-700 border-gray-300'
            }`}
          >
            {cat.nombre}
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.length === 0 ? (
          <div className="col-span-full text-center text-gray-500">
            No hay productos disponibles
          </div>
        ) : (
          products.map((product) => (
            <Link
              key={product.id}
              href={`/products/${product.id}`}
              className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-lg transition-shadow"
            >
              {product.imageUrl && (
                <img
                  src={product.imageUrl}
                  alt={product.nombre}
                  className="w-full h-40 object-cover rounded-md mb-3"
                />
              )}

              <h2 className="text-xl font-semibold text-gray-900 mb-2">
                {product.nombre}
              </h2>
              <p className="text-lg font-bold text-gray-900 mb-1">
                S/ {product.precio}
              </p>
              {product.descripcion && (
                <p className="text-sm text-gray-600 line-clamp-2">
                  {product.descripcion}
                </p>
              )}
            </Link>
          ))
        )}
      </div>
    </div>
  );
}
