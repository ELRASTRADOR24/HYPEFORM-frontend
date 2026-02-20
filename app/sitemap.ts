import { MetadataRoute } from 'next';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
    const baseUrl = 'https://hypeform.com';
    const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://127.0.0.1:5001";

    // Static pages
    const routes = [
        '',
        '/shop',
        '/login',
        '/register',
        '/cart',
        '/wishlist',
        '/about',
        '/privacy',
        '/terms',
    ].map((route) => ({
        url: `${baseUrl}${route}`,
        lastModified: new Date(),
        changeFrequency: 'daily' as const,
        priority: route === '' ? 1 : 0.8,
    }));

    // Dynamic Product Pages
    let productRoutes: MetadataRoute.Sitemap = [];
    try {
        const response = await fetch(`${apiUrl}/api/products`, { next: { revalidate: 3600 } });
        if (response.ok) {
            const products = await response.json();
            productRoutes = products.map((product: any) => ({
                url: `${baseUrl}/product/${product.id}`,
                lastModified: new Date(), // Ideally this would come from product.updatedAt
                changeFrequency: 'weekly' as const,
                priority: 0.9, // High priority for products
            }));
        }
    } catch (error) {
        console.error("Failed to generate product sitemap:", error);
    }

    return [...routes, ...productRoutes];
}
