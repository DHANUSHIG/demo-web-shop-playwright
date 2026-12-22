import { test as base, expect } from '@playwright/test';
import path from 'path';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { config } from '../config/ConfigReader';
import { AddTOCartPage } from '../pages/AddTOCartPage';
import { ProductDetailsPage } from '../pages/ProductDetailsPage';
import { SearchPage } from '../pages/SearchPage';
import { ShoppingCartPage } from '../pages/ShoppingCartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { BillingPage } from '../pages/BillingPage';
import { RandomData } from '../utils/RandomData';
import { logger as rootLogger, Logger } from '../utils/Logger';

export { expect } from '@playwright/test';

type WorkerAccount = {
    email: string;
    password: string;
};

type TestFixtures = {
    logger: Logger;
    login: void;
    searchPage: SearchPage;
    productDetailsPage: ProductDetailsPage;
    addToCartPage: AddTOCartPage;
    shoppingcartPage: ShoppingCartPage;
    checkoutpage: CheckoutPage;
    billingPage: BillingPage;
};

type WorkerFixtures = {
    workerAccount: WorkerAccount;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
    workerAccount: [
        async ({ browser }, use, workerInfo) => {
            const email = `pw_w${workerInfo.parallelIndex}_${Date.now()}_${RandomData.generateRandomString(6)}@example.com`;
            const password = `${RandomData.generateRandomString(8)}@123`;
            const workerLogger = rootLogger.child({
                project: workerInfo.project.name,
                worker: workerInfo.workerIndex,
            });

            const context = await browser.newContext();
            try {
                const page = await context.newPage();
                const registerPage = new RegisterPage(page);
                workerLogger.info(
                    { event: 'WORKER_ACCOUNT_INIT' },
                    `Registering isolated account for worker ${workerInfo.workerIndex}`
                );
                await page.goto(config.baseUrl);
                await registerPage.Register(
                    RandomData.generateRandomString(6),
                    RandomData.generateRandomString(6),
                    email,
                    password,
                    password
                );
                await expect(page.getByText('Your registration completed')).toBeVisible({ timeout: 15_000 });
                workerLogger.info(
                    { event: 'WORKER_ACCOUNT_READY' },
                    `Isolated account ready for worker ${workerInfo.workerIndex}`
                );
            } finally {
                await context.close();
            }

            await use({ email, password });
        },
        { scope: 'worker' },
    ],

    logger: [
        async ({}, use, testInfo) => {
            const testLogger = rootLogger.child({
                test: testInfo.title,
                file: path.basename(testInfo.file),
                project: testInfo.project.name,
                worker: testInfo.workerIndex,
            });

            testLogger.info({ event: 'TEST_START' }, `Test started: ${testInfo.title}`);

            await use(testLogger);

            const durationMs = testInfo.duration;
            const status = testInfo.status;

            if (status === 'passed') {
                testLogger.info(
                    { event: 'TEST_PASSED', durationMs },
                    `Test passed in ${durationMs}ms: ${testInfo.title}`
                );
            } else if (status === 'failed' || status === 'timedOut') {
                const errorMsg = testInfo.errors[0]?.message || 'Unknown error';
                testLogger.error(
                    { event: 'TEST_FAILED', status, durationMs, error: errorMsg },
                    `Test failed (${status}) in ${durationMs}ms: ${testInfo.title} - ${errorMsg}`
                );
            }
        },
        { auto: true },
    ],

    login: async ({ page, logger, workerAccount }, use) => {
        logger.debug({ event: 'NAVIGATE' }, `Navigating to base URL: ${config.baseUrl}`);
        await page.goto(config.baseUrl);

        const loginPage = new LoginPage(page);
        logger.debug({ event: 'AUTH' }, 'Initiating user login sequence');
        await loginPage.Loginpage.click();

        await loginPage.login(workerAccount.email, workerAccount.password);
        await expect(loginPage.logoutButton).toBeVisible();
        logger.info({ event: 'AUTH_SUCCESS' }, 'User authentication completed');

        await use();
    },

    searchPage: async ({ page }, use) => {
        await use(new SearchPage(page));
    },

    productDetailsPage: async ({ page }, use) => {
        await use(new ProductDetailsPage(page));
    },

    addToCartPage: async ({ page }, use) => {
        await use(new AddTOCartPage(page));
    },

    shoppingcartPage: async ({ page }, use) => {
        await use(new ShoppingCartPage(page));
    },

    checkoutpage: async ({ page }, use) => {
        await use(new CheckoutPage(page));
    },

    billingPage: async ({ page }, use) => {
        await use(new BillingPage(page));
    },
});
