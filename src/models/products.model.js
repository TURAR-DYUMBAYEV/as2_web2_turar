import { randomUUID } from 'node:crypto';
import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const filePath = fileURLToPath(new URL('../../data/products.json', import.meta.url));
const requiredFields = ['name', 'category', 'price'];

const rules = {
    name: (value) => isNonEmptyString(value) || 'name must be a non-empty string',
    category: (value) => isNonEmptyString(value) || 'category must be a non-empty string',
    price: (value) => (Number.isFinite(value) && value >= 0)
        || 'price must be a number greater than or equal to 0',
    inStock: (value) => typeof value === 'boolean' || 'inStock must be a boolean'
};

function isNonEmptyString(value) {
    return typeof value === 'string' && value.trim() !== '';
}

// Returns only the known fields and the list of every problem found.
export function validateProduct(body, { partial = false } = {}) {
    if (body === null || typeof body !== 'object' || Array.isArray(body)) {
        return { fields: {}, errors: ['request body must be a JSON object'] };
    }
    const fields = {};
    const errors = [];
    for (const [field, check] of Object.entries(rules)) {
        if (Object.hasOwn(body, field)) {
            const result = check(body[field]);
            if (result !== true) errors.push(result);
            fields[field] = body[field];
        } else if (!partial && requiredFields.includes(field)) {
            errors.push(`${field} is required`);
        }
    }
    return { fields, errors };
}

async function readAll() {
    try {
        return JSON.parse(await readFile(filePath, 'utf8'));
    } catch (error) {
        if (error.code !== 'ENOENT') throw error;
        await mkdir(dirname(filePath), { recursive: true });
        await writeAll([]);
        return [];
    }
}

// Replace the file only after the complete JSON has been written.
async function writeAll(products) {
    const temporaryPath = `${filePath}.tmp`;
    await writeFile(temporaryPath, JSON.stringify(products, null, 2) + '\n');
    await rename(temporaryPath, filePath);
}

// Run file operations one by one so simultaneous requests cannot lose updates.
let queue = Promise.resolve();
function inQueue(operation) {
    const result = queue.then(operation);
    queue = result.catch(() => {});
    return result;
}

export async function findAll(category) {
    const products = await inQueue(readAll);
    if (category === undefined) return products;
    const wanted = String(category).toLowerCase();
    return products.filter((product) => product.category.toLowerCase() === wanted);
}

export async function findById(id) {
    const products = await inQueue(readAll);
    return products.find((product) => product.id === id);
}

export async function create(fields) {
    return inQueue(async () => {
        const products = await readAll();
        const now = new Date().toISOString();
        const product = { id: randomUUID(), ...fields, createdAt: now, updatedAt: now };
        products.push(product);
        await writeAll(products);
        return product;
    });
}

// Finds a product, saves the version returned by change() and returns it.
async function save(id, change) {
    return inQueue(async () => {
        const products = await readAll();
        const index = products.findIndex((product) => product.id === id);
        if (index === -1) return null;
        products[index] = { ...change(products[index]), updatedAt: new Date().toISOString() };
        await writeAll(products);
        return products[index];
    });
}

export async function replace(id, fields) {
    return save(id, (old) => ({ id: old.id, ...fields, createdAt: old.createdAt }));
}

export async function update(id, fields) {
    return save(id, (old) => ({ ...old, ...fields }));
}

export async function remove(id) {
    return inQueue(async () => {
        const products = await readAll();
        const remaining = products.filter((product) => product.id !== id);
        if (remaining.length === products.length) return false;
        await writeAll(remaining);
        return true;
    });
}
