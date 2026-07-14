const express = require('express');
const authenticate = require('../middleware/auth');
const { asyncHandler } = require('../middleware/errorHandler');
const { addComment, listComments } = require('../controllers/comment.controller');

// mergeParams lets this router read :ticketId from the parent route
// when it's mounted at /tickets/:ticketId/comments in app.js.
const router = express.Router({ mergeParams: true });

router.use(authenticate);

router.post('/', asyncHandler(addComment));
router.get('/', asyncHandler(listComments));

module.exports = router;
