const jwt = require('jsonwebtoken');
const { isTokenInvalidated } = require('../app/auth/controller');

// Utilisez la variable d'environnement JWT_SECRET ou une valeur par défaut
const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key';

module.exports = (req, res, next) => {
  // Get the token from the Authorization header (Bearer <token>)
  const token = req.headers.authorization?.split(' ')[1];

  if (!token) {
    return res
      .status(401)
      .json({ message: 'Accès refusé. Aucun jeton fourni.' });
  }

  // Vérifier si le token est dans la liste des tokens invalidés
  if (isTokenInvalidated(token)) {
    return res.status(401).json({ message: 'Session expirée ou déconnectée.' });
  }

  // Verify the token
  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) {
      return res.status(403).json({ message: 'Jeton invalide' });
    }

    // Attach the decoded user information to the request object
    req.user = decoded;

    // Proceed to the next middleware or route handler
    next();
  });
};
