const db = require('../config/db');

exports.lister = async () => {
    const [rows] = await db.query(
        `SELECT p.*, GROUP_CONCAT(c.nom SEPARATOR ', ') AS categories,
            GROUP_CONCAT(c.id) AS categorie_ids
     FROM points_collecte p
     LEFT JOIN point_categories pc ON pc.point_id = p.id
     LEFT JOIN categories_dechets c ON c.id = pc.categorie_id
     GROUP BY p.id ORDER BY p.nom`);
    return rows;
};

exports.definirCategories = async (id, ids = []) => {
    const cnx = await db.getConnection();
    try {
        await cnx.beginTransaction();
        await cnx.execute('DELETE FROM point_categories WHERE point_id = ?', [id]);
        for (const c of ids) {
            await cnx.execute('INSERT INTO point_categories VALUES (?, ?)', [id, c]);
        }
        await cnx.commit();
    } catch (e) {
        await cnx.rollback();
        throw e;
    } finally {
        cnx.release();
    }
    return { id };
};