function notFound(req, res) {
    res.json({error:`Route not found ${req.method} ${req.originalUrl}`}).status(404);
}
export default notFound;