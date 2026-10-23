CREATE TABLE categories (
                            "categoryId" INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                            "category" TEXT NOT NULL UNIQUE,
                            "categoryLabel" TEXT NOT NULL
);

CREATE TABLE subscriptions (
                               "subscriptionId" INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                               "subscriptionName" TEXT NOT NULL,
                               "categoryId" INTEGER NOT NULL REFERENCES categories("categoryId"),
                               "amountPerPayment" NUMERIC(10, 2) NOT NULL CHECK ("amountPerPayment" > 0),
                               "frequency" TEXT NOT NULL,
                               "importance" INTEGER NOT NULL CHECK ("importance" BETWEEN 1 AND 5),
                               "startDate" DATE NOT NULL,
                               "divertToInvestment" BOOLEAN NOT NULL DEFAULT FALSE
);
