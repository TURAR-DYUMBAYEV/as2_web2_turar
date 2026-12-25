import * as productsModel from '../models/products.model.js';

function sendNotFound(res) {
    res.status(404).json({ error: { status: 404, message: 'Product not found' } });
}

export async function listProducts(req, res) {
    const products = await productsModel.findAll(req.query.category);
    res.status(200).json({ count: products.length, data: products });
}

export async function getProduct(req, res) {
    const product = await productsModel.findById(req.params.id);
    if (!product) return sendNotFound(res);
    res.status(200).json({ data: product });
}

export async function createProduct(req, res) {
    const product = await productsModel.create(req.body);
    res.set('Location', `/api/products/${product.id}`);
    res.status(201).json({ data: product });
}

export async function replaceProduct(req, res) {
    const product = await productsModel.replace(req.params.id, req.body);
    if (!product) return sendNotFound(res);
    res.status(200).json({ data: product });
}

export async function updateProduct(req, res) {
    const product = await productsModel.update(req.params.id, req.body);
    if (!product) return sendNotFound(res);
    res.status(200).json({ data: product });
}

export async function deleteProduct(req, res) {
    const deleted = await productsModel.remove(req.params.id);
    if (!deleted) return sendNotFound(res);
    res.status(204).end();
}
