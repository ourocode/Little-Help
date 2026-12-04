-- Define the database tables and their rules.
-- These CREATE TABLE statements are for the initial setup.
-- Store the available subscription categories.
CREATE TABLE categories (
                            "categoryId" INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                            "category" TEXT NOT NULL UNIQUE,
                            "categoryLabel" TEXT NOT NULL
);

-- Create the table that stores subscription details.
CREATE TABLE subscriptions (
                                -- Automatically generate a unique whole-number ID for each subscription.
                               "subscriptionId" INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
                               "subscriptionName" TEXT NOT NULL,
                                -- Link this subscription to an existing category through its ID.
                                -- REFERENCES creates a foreign key and prevents IDs that do not exist in categories.
                               "categoryId" INTEGER NOT NULL REFERENCES categories("categoryId"),
                                -- Store the cost of one payment as an exact decimal.
                                -- NUMERIC(10, 2) allows 10 digits total, with 2 after the decimal point.
                                -- CHECK requires the stored amount to be greater than zero.
                               "amountPerPayment" NUMERIC(10, 2) NOT NULL CHECK ("amountPerPayment" > 0),
                               "frequency" TEXT NOT NULL,
                                -- CHECK rejects values outside this range.
                               "importance" INTEGER NOT NULL CHECK ("importance" BETWEEN 1 AND 5),
                               "startDate" DATE NOT NULL,
                                -- Record whether this subscription is marked as a diversion candidate.
                                -- New subscriptions default to FALSE.
                               "divertToInvestment" BOOLEAN NOT NULL DEFAULT FALSE
);
-- Record individual subscription payments with their date and amount paid.
CREATE TABLE payments (
    "paymentId" INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    "subscriptionId" INTEGER NOT NULL REFERENCES subscriptions("subscriptionId"),
    "amountPerPayment" NUMERIC (10,2) NOT NULL CHECK ("amountPerPayment" > 0),
    "paymentDate" DATE NOT NULL
);