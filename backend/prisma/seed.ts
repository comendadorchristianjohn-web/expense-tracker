import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";
import "dotenv/config";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Seeding database...");

  const passwordHash = await bcrypt.hash("password123", 10);

  // 1. Create Default User
  const defaultUser = await prisma.user.upsert({
    where: { email: "john.doe@example.com" },
    update: {
      passwordHash,
    },
    create: {
      name: "John Doe",
      email: "john.doe@example.com",
      passwordHash,
    },
  });
  console.log(`Default User created/found: ${defaultUser.name} (${defaultUser.id})`);

  // 2. Define standard categories
  const categoriesData = [
    // Income Categories
    { name: "Salary", type: "INCOME", icon: "Briefcase", color: "#10B981" },
    { name: "Freelance", type: "INCOME", icon: "Laptop", color: "#3B82F6" },
    { name: "Investments", type: "INCOME", icon: "TrendingUp", color: "#8B5CF6" },
    { name: "Other Income", type: "INCOME", icon: "PlusCircle", color: "#EC4899" },
    
    // Expense Categories
    { name: "Food & Dining", type: "EXPENSE", icon: "Utensils", color: "#EF4444" },
    { name: "Housing & Rent", type: "EXPENSE", icon: "Home", color: "#F59E0B" },
    { name: "Utilities", type: "EXPENSE", icon: "Zap", color: "#06B6D4" },
    { name: "Transportation", type: "EXPENSE", icon: "Car", color: "#3B82F6" },
    { name: "Entertainment", type: "EXPENSE", icon: "Film", color: "#8B5CF6" },
    { name: "Shopping", type: "EXPENSE", icon: "ShoppingBag", color: "#EC4899" },
    { name: "Health & Fitness", type: "EXPENSE", icon: "Heart", color: "#10B981" },
    { name: "Miscellaneous", type: "EXPENSE", icon: "Box", color: "#6B7280" },
  ];

  for (const cat of categoriesData) {
    const existing = await prisma.category.findFirst({
      where: { name: cat.name, type: cat.type },
    });
    if (!existing) {
      await prisma.category.create({ data: cat });
      console.log(`Created Category: ${cat.name} (${cat.type})`);
    } else {
      console.log(`Category exists: ${cat.name} (${cat.type})`);
    }
  }

  // 3. Let's add some sample transactions for the default user to populate charts immediately
  const categories = await prisma.category.findMany();
  const salaryCat = categories.find((c) => c.name === "Salary");
  const foodCat = categories.find((c) => c.name === "Food & Dining");
  const rentCat = categories.find((c) => c.name === "Housing & Rent");
  const utilsCat = categories.find((c) => c.name === "Utilities");
  const entCat = categories.find((c) => c.name === "Entertainment");

  const today = new Date();
  const getPastDate = (daysAgo: number) => {
    const d = new Date(today);
    d.setDate(today.getDate() - daysAgo);
    return d;
  };

  const sampleTransactions = [
    {
      amount: 5000,
      description: "Monthly Salary Payment",
      date: getPastDate(15),
      userId: defaultUser.id,
      categoryId: salaryCat?.id || "",
    },
    {
      amount: 1200,
      description: "Appartment Monthly Rent",
      date: getPastDate(12),
      userId: defaultUser.id,
      categoryId: rentCat?.id || "",
    },
    {
      amount: 150.5,
      description: "Grocery shopping",
      date: getPastDate(8),
      userId: defaultUser.id,
      categoryId: foodCat?.id || "",
    },
    {
      amount: 45.2,
      description: "Dinner at Italian restaurant",
      date: getPastDate(4),
      userId: defaultUser.id,
      categoryId: foodCat?.id || "",
    },
    {
      amount: 85,
      description: "Electric Bill",
      date: getPastDate(5),
      userId: defaultUser.id,
      categoryId: utilsCat?.id || "",
    },
    {
      amount: 12.99,
      description: "Netflix Subscription",
      date: getPastDate(10),
      userId: defaultUser.id,
      categoryId: entCat?.id || "",
    },
    {
      amount: 600,
      description: "Freelance web design project",
      date: getPastDate(2),
      userId: defaultUser.id,
      categoryId: categories.find((c) => c.name === "Freelance")?.id || "",
    },
  ];

  // Only create sample transactions if user has no transactions yet
  const txCount = await prisma.transaction.count({
    where: { userId: defaultUser.id },
  });
  if (txCount === 0) {
    for (const tx of sampleTransactions) {
      if (tx.categoryId) {
        await prisma.transaction.create({ data: tx });
      }
    }
    console.log("Sample transactions seeded.");
  }

  // 4. Pre-create some sample budgets for the default user
  const budgetCount = await prisma.budget.count({
    where: { userId: defaultUser.id },
  });
  if (budgetCount === 0) {
    const budgetsToCreate = [
      {
        amount: 300,
        month: today.getMonth() + 1,
        year: today.getFullYear(),
        userId: defaultUser.id,
        categoryId: foodCat?.id || "",
      },
      {
        amount: 1500,
        month: today.getMonth() + 1,
        year: today.getFullYear(),
        userId: defaultUser.id,
        categoryId: rentCat?.id || "",
      },
      {
        amount: 150,
        month: today.getMonth() + 1,
        year: today.getFullYear(),
        userId: defaultUser.id,
        categoryId: utilsCat?.id || "",
      },
      {
        amount: 50,
        month: today.getMonth() + 1,
        year: today.getFullYear(),
        userId: defaultUser.id,
        categoryId: entCat?.id || "",
      },
    ];

    for (const b of budgetsToCreate) {
      if (b.categoryId) {
        await prisma.budget.create({ data: b });
      }
    }
    console.log("Sample budgets seeded.");
  }

  console.log("Seeding complete!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
