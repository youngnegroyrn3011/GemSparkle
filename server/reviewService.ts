import { db } from "./db";
import { products, customerReviews, productAnalytics } from "@shared/schema";
import { eq, desc, and, gte, sql } from "drizzle-orm";

export class ReviewService {
  
  /**
   * Calculate and update product analytics based on reviews
   */
  static async updateProductAnalytics(productId: string) {
    try {
      // Get all reviews for this product
      const reviews = await db
        .select()
        .from(customerReviews)
        .where(and(
          eq(customerReviews.productId, productId),
          eq(customerReviews.isPublic, true)
        ));

      if (reviews.length === 0) {
        return;
      }

      // Calculate analytics
      const totalReviews = reviews.length;
      const averageRating = reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews;
      const averageRatingScaled = Math.round(averageRating * 100); // Store as integer for precision

      // Calculate monthly score (recent reviews + high ratings get higher scores)
      const now = new Date();
      const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
      
      const recentReviews = reviews.filter(review => 
        review.createdAt && new Date(review.createdAt) >= thirtyDaysAgo
      );

      const monthlyScore = Math.round(
        (recentReviews.length * 10) + // Recent activity bonus
        (averageRating * 20) + // Rating quality bonus
        (totalReviews * 2) // Review quantity bonus
      );

      // Determine special status
      const isFreshFromMines = recentReviews.length >= 3 && averageRating >= 4.0;
      const isBestsellerOfMonth = monthlyScore >= 50 && totalReviews >= 5;

      // Get the latest review date
      const latestReview = reviews.reduce((latest, current) => {
        const currentDate = current.createdAt ? new Date(current.createdAt) : new Date(0);
        const latestDate = latest.createdAt ? new Date(latest.createdAt) : new Date(0);
        return currentDate > latestDate ? current : latest;
      });

      // Check if analytics record exists, update or insert
      const existingAnalytics = await db
        .select()
        .from(productAnalytics)
        .where(eq(productAnalytics.productId, productId))
        .limit(1);

      if (existingAnalytics.length > 0) {
        // Update existing record
        await db
          .update(productAnalytics)
          .set({
            totalReviews,
            averageRating: averageRatingScaled,
            lastReviewDate: latestReview.createdAt,
            isFreshFromMines,
            isBestsellerOfMonth,
            monthlyScore,
            updatedAt: new Date(),
          })
          .where(eq(productAnalytics.productId, productId));
      } else {
        // Insert new record
        await db
          .insert(productAnalytics)
          .values({
            productId,
            totalReviews,
            averageRating: averageRatingScaled,
            viewCount: 0,
            totalSales: 0,
            lastReviewDate: latestReview.createdAt,
            isFreshFromMines,
            isBestsellerOfMonth,
            monthlyScore,
          });
      }

    } catch (error) {
      console.error(`Error updating analytics for product ${productId}:`, error);
    }
  }

  /**
   * Get products marked as "Fresh from the Mines"
   */
  static async getFreshFromMinesProducts() {
    try {
      const freshProducts = await db
        .select({
          id: products.id,
          name: products.name,
          description: products.description,
          price: products.price,
          imageUrl: products.imageUrl,
          stock: products.stock,
          category: products.category,
          createdAt: products.createdAt,
          averageRating: productAnalytics.averageRating,
          totalReviews: productAnalytics.totalReviews,
          monthlyScore: productAnalytics.monthlyScore,
        })
        .from(products)
        .innerJoin(productAnalytics, eq(products.id, productAnalytics.productId))
        .where(eq(productAnalytics.isFreshFromMines, true))
        .orderBy(desc(productAnalytics.lastReviewDate))
        .limit(12);

      // Get recent reviews for each product
      const productsWithReviews = await Promise.all(
        freshProducts.map(async (product) => {
          const reviews = await db
            .select()
            .from(customerReviews)
            .where(and(
              eq(customerReviews.productId, product.id),
              eq(customerReviews.isPublic, true)
            ))
            .orderBy(desc(customerReviews.createdAt))
            .limit(3);

          return {
            ...product,
            reviews,
            averageRating: product.averageRating / 100, // Convert back from scaled integer
          };
        })
      );

      return productsWithReviews;
    } catch (error) {
      console.error("Error fetching fresh from mines products:", error);
      return [];
    }
  }

  /**
   * Get products marked as "Bestseller of the Month"
   */
  static async getBestsellerOfMonthProducts() {
    try {
      const bestsellerProducts = await db
        .select({
          id: products.id,
          name: products.name,
          description: products.description,
          price: products.price,
          imageUrl: products.imageUrl,
          stock: products.stock,
          category: products.category,
          createdAt: products.createdAt,
          averageRating: productAnalytics.averageRating,
          totalReviews: productAnalytics.totalReviews,
          monthlyScore: productAnalytics.monthlyScore,
        })
        .from(products)
        .innerJoin(productAnalytics, eq(products.id, productAnalytics.productId))
        .where(eq(productAnalytics.isBestsellerOfMonth, true))
        .orderBy(desc(productAnalytics.monthlyScore))
        .limit(16);

      // Get reviews for each product
      const productsWithReviews = await Promise.all(
        bestsellerProducts.map(async (product) => {
          const reviews = await db
            .select()
            .from(customerReviews)
            .where(and(
              eq(customerReviews.productId, product.id),
              eq(customerReviews.isPublic, true)
            ))
            .orderBy(desc(customerReviews.rating), desc(customerReviews.createdAt))
            .limit(5);

          return {
            ...product,
            reviews,
            averageRating: product.averageRating / 100, // Convert back from scaled integer
          };
        })
      );

      return productsWithReviews;
    } catch (error) {
      console.error("Error fetching bestseller of month products:", error);
      return [];
    }
  }

  /**
   * Add a new customer review
   */
  static async addReview(reviewData: {
    productId: string;
    customerName: string;
    customerEmail?: string;
    rating: number;
    reviewText?: string;
  }) {
    try {
      // Insert the review
      const [newReview] = await db
        .insert(customerReviews)
        .values({
          ...reviewData,
          isVerified: false, // Would be set to true after verification process
          isPublic: true,
        })
        .returning();

      // Update product analytics
      await this.updateProductAnalytics(reviewData.productId);

      return newReview;
    } catch (error) {
      console.error("Error adding review:", error);
      throw error;
    }
  }

  /**
   * Initialize analytics for all products (run once or periodically)
   */
  static async initializeAllProductAnalytics() {
    try {
      const allProducts = await db.select({ id: products.id }).from(products);
      
      for (const product of allProducts) {
        await this.updateProductAnalytics(product.id);
      }

      console.log(`Initialized analytics for ${allProducts.length} products`);
    } catch (error) {
      console.error("Error initializing product analytics:", error);
    }
  }

  /**
   * Generate sample reviews for demonstration (development only)
   */
  static async generateSampleReviews() {
    try {
      const allProducts = await db.select().from(products);
      
      const sampleReviews = [
        { rating: 5, text: "Absolutely stunning! The quality exceeded my expectations.", name: "Sarah Johnson" },
        { rating: 5, text: "Beautiful gemstone, exactly as described. Fast shipping!", name: "Michael Chen" },
        { rating: 4, text: "Great quality and beautiful color. Very satisfied.", name: "Emma Wilson" },
        { rating: 5, text: "Perfect for my collection. Highly recommended!", name: "David Brown" },
        { rating: 4, text: "Lovely piece, well packaged and authentic.", name: "Lisa Garcia" },
        { rating: 5, text: "Exceptional quality and customer service.", name: "James Miller" },
        { rating: 4, text: "Beautiful stone with excellent clarity.", name: "Anna Davis" },
        { rating: 5, text: "Worth every penny! Will definitely buy again.", name: "Robert Taylor" },
      ];

      for (const product of allProducts) {
        // Add 2-6 random reviews per product
        const numReviews = Math.floor(Math.random() * 5) + 2;
        const shuffledReviews = [...sampleReviews].sort(() => Math.random() - 0.5);
        
        for (let i = 0; i < numReviews; i++) {
          const review = shuffledReviews[i % shuffledReviews.length];
          const daysAgo = Math.floor(Math.random() * 45); // Random date within last 45 days
          const reviewDate = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
          
          await db.insert(customerReviews).values({
            productId: product.id,
            customerName: review.name,
            customerEmail: `${review.name.toLowerCase().replace(' ', '.')}@example.com`,
            rating: review.rating,
            reviewText: review.text,
            isVerified: true,
            isPublic: true,
            createdAt: reviewDate,
          });
        }
        
        // Update analytics for this product
        await this.updateProductAnalytics(product.id);
      }

      console.log("Sample reviews generated successfully");
    } catch (error) {
      console.error("Error generating sample reviews:", error);
    }
  }
}