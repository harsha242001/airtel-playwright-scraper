import { test, expect } from '@playwright/test';
import { json } from 'node:stream/consumers';
import fs from 'fs';

test('My first', async ({ page }) => {
    function cleanText(text: string) {
        return text
            .replace(/\n+/g, ' ')
            .replace(/\s+/g, ' ')
            .replace(/₹/g, ' ')
            .replace(/validity|data/gi, '')
            .trim();
    }


    const result: any[] = [];
    await page.goto('https://www.airtel.in/recharge-online');
    const title = page.getByRole('tab', { name: 'Truly Unlimited' })
    await expect(title).toBeVisible()
    const sections = page.locator('div.tabs-single-content[data-tab-name]');
    const count = await sections.count()
    console.log(count)

    for (let i = 0; i < count; i++) {
        const categoryobj = { category: "", plans: [] as any[] }
        const section = sections.nth(i)
        const category = await section.getAttribute('data-tab-name')
        categoryobj.category = category ?? ""
        console.log(category)

        const plancards = section.locator('div.pack-card-container')
        const planCount = await plancards.count()
        console.log(planCount)
        for (let j = 0; j < planCount; j++) {
            const planobj = {
                price: "",
                data: "",
                validity: "",
                calls: '',
                benefits: [] as string[]
            }


            const plan = plancards.nth(j)
            const price = await plan.locator('div.pack-card-detail')
            const pricetext = await price.allInnerTexts()

            for (const text of pricetext) {
                if (text.includes('₹')) {
                    planobj.price = cleanText(text)
                }
                else if (text.includes('GB') || text.includes('MB')) {
                    planobj.data = cleanText(text)
                }
                else if (text.includes('Days')) {
                    planobj.validity = cleanText(text)
                }
                else if (text.includes('Calls')) {
                    planobj.calls = cleanText(text)
                }
                else {
                    planobj.benefits.push(cleanText(text))
                }
            }

            categoryobj.plans.push(planobj)
        }


        result.push(categoryobj)


    }


    console.log(JSON.stringify(result, null, 2))

    const rows: string[] = [];
    rows.push('price,data,validity,calls,benefits');
    for (const category of result) {
        for (const plan of category.plans) {
            rows.push(`${plan.price},${plan.data},${plan.validity},${plan.calls},${plan.benefits.join(',')}`);
        }
    }

    fs.writeFileSync('Airtel_Plans_webscraped.csv', rows.join('\n'));


})
