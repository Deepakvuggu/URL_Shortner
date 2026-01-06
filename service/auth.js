
//For authentocation based on user and id before cretaing a session for each logged in user
const sessionIdToUserMap = new Map();

function setUser(id, user) {
    sessionIdToUserMap.set(id, user);
}

function getUser(id) {
    return sessionIdToUserMap.get(id)
}

module.exports = {
    setUser,
    getUser
}