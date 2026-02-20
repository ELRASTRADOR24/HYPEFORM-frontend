import ShopClient from "@/components/shop-client";

async function getProducts() {
  try {
    const res = await fetch("http://127.0.0.1:5001/api/products", {
      cache: "no-store", // Ensure fresh data
      next: { revalidate: 0 }
    });

    if (!res.ok) {
      throw new Error("Failed to fetch products");
    }

    return await res.json();
  } catch (error: any) {
    console.warn("⚠️ Shop Page: Backend fetch failed, using local fallback. Error:", error.message);
    const { getFallbackProducts } = await import("@/data/products");
    return getFallbackProducts();
  }
}

export default async function ShopPage() {
  const products = await getProducts();

  return (
    <ShopClient initialProducts={products} />
  );
}
