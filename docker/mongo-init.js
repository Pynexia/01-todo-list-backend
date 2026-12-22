const appDb = db.getSiblingDB(process.env.MONGO_DB);
const username = process.env.MONGO_APP_USER;
const password = process.env.MONGO_APP_PASSWORD;

if (!appDb.getUser(username)) {
  appDb.createUser({
    user: username,
    pwd: password,
    roles: [{ role: 'readWrite', db: process.env.MONGO_DB }],
  });
}
