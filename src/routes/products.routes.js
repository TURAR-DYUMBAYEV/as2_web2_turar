import { Router } from 'express';
import * as controller from '../controllers/products.controller.js';
import { validateProduct } from '../models/products.model.js';
import { validate } from '../middleware/validate.js';
import { methodNotAllowed } from '../middleware/methodNotAllowed.js';

const router = Router();

router.route('/')
    .get(controller.listProducts)
    .post(validate(validateProduct), controller.createProduct)
    .all(methodNotAllowed('GET', 'POST'));

router.route('/:id')
    .get(controller.getProduct)
    .put(validate(validateProduct), controller.replaceProduct)
    .patch(validate(validateProduct, { partial: true }), controller.updateProduct)
    .delete(controller.deleteProduct)
    .all(methodNotAllowed('GET', 'PUT', 'PATCH', 'DELETE'));

export default router;
