export function getInfo(req, res) {
    res.status(200).json({
        fullName: 'Turar Dyumbayev',
        group: 'SE-2535',
        variant: 4,
        resource: 'products',
        endpoints: [
            'GET /',
            'GET /api/products',
            'GET /api/products/:id',
            'POST /api/products',
            'PUT /api/products/:id',
            'PATCH /api/products/:id',
            'DELETE /api/products/:id'
        ]
    });
}
