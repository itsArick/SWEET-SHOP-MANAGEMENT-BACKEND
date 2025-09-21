import chai from 'chai';
import chaiHttp from 'chai-http';
import app from '../app.js';
import User from '../models/User.js';
import Sweet from '../models/Sweet.js';

chai.use(chaiHttp);
const expect = chai.expect;

describe('API Routes', () => {
  let userToken, adminToken, sweetId;

  before(async () => {
    // Clean database
    await User.deleteMany({});
    await Sweet.deleteMany({});

    // Create test users
    const admin = new User({
      username: 'admin',
      email: 'admin@test.com',
      password: 'admin123',
      role: 'admin'
    });
    await admin.save();

    const user = new User({
      username: 'user',
      email: 'user@test.com',
      password: 'user123'
    });
    await user.save();

    // Get tokens
    const adminLogin = await chai.request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@test.com', password: 'admin123' });
    adminToken = adminLogin.body.data.token;

    const userLogin = await chai.request(app)
      .post('/api/auth/login')
      .send({ email: 'user@test.com', password: 'user123' });
    userToken = userLogin.body.data.token;

    // Create test sweet
    const sweetRes = await chai.request(app)
      .post('/api/sweets')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        name: 'Test Chocolate',
        category: 'chocolate',
        price: 5.99,
        quantity: 10,
        description: 'Delicious test chocolate'
      });
    sweetId = sweetRes.body.data.sweet._id;
  });

  describe('Auth Routes', () => {
    it('should register new user', async () => {
      const res = await chai.request(app)
        .post('/api/auth/register')
        .send({
          username: 'newuser',
          email: 'newuser@test.com',
          password: 'password123'
        });

      expect(res).to.have.status(201);
      expect(res.body.success).to.be.true;
      expect(res.body.data).to.have.property('token');
    });

    it('should not register user with existing email', async () => {
      const res = await chai.request(app)
        .post('/api/auth/register')
        .send({
          username: 'duplicate',
          email: 'user@test.com',
          password: 'password123'
        });

      expect(res).to.have.status(409);
      expect(res.body.success).to.be.false;
    });

    it('should login user with valid credentials', async () => {
      const res = await chai.request(app)
        .post('/api/auth/login')
        .send({
          email: 'user@test.com',
          password: 'user123'
        });

      expect(res).to.have.status(200);
      expect(res.body.success).to.be.true;
      expect(res.body.data).to.have.property('token');
    });

    it('should get user profile', async () => {
      const res = await chai.request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body.data.user).to.have.property('username', 'user');
    });
  });

  describe('Sweet Routes', () => {
    it('should get all sweets for authenticated user', async () => {
      const res = await chai.request(app)
        .get('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body.data.sweets).to.be.an('array');
    });

    it('should create sweet as admin', async () => {
      const res = await chai.request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          name: 'New Sweet',
          category: 'candy',
          price: 3.99,
          quantity: 25,
          description: 'A new sweet treat'
        });

      expect(res).to.have.status(201);
      expect(res.body.data.sweet.name).to.equal('New Sweet');
    });

    it('should not create sweet as regular user', async () => {
      const res = await chai.request(app)
        .post('/api/sweets')
        .set('Authorization', `Bearer ${userToken}`)
        .send({
          name: 'Unauthorized Sweet',
          category: 'candy',
          price: 3.99,
          quantity: 25
        });

      expect(res).to.have.status(403);
    });

    it('should search sweets', async () => {
      const res = await chai.request(app)
        .get('/api/sweets/search?name=chocolate')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body.data.sweets).to.be.an('array');
    });

    it('should purchase sweet', async () => {
      const res = await chai.request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 2 });

      expect(res).to.have.status(200);
      expect(res.body.message).to.equal('Purchase successful');
    });

    it('should not purchase more than available stock', async () => {
      const res = await chai.request(app)
        .post(`/api/sweets/${sweetId}/purchase`)
        .set('Authorization', `Bearer ${userToken}`)
        .send({ quantity: 100 });

      expect(res).to.have.status(400);
      expect(res.body.message).to.equal('Insufficient stock');
    });

    it('should restock sweet as admin', async () => {
      const res = await chai.request(app)
        .post(`/api/sweets/${sweetId}/restock`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ quantity: 50 });

      expect(res).to.have.status(200);
      expect(res.body.message).to.equal('Restock successful');
    });
  });

  describe('Purchase Routes', () => {
    it('should get user purchase history', async () => {
      const res = await chai.request(app)
        .get('/api/purchases/my-purchases')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(200);
      expect(res.body.data.purchases).to.be.an('array');
    });

    it('should get all purchases as admin', async () => {
      const res = await chai.request(app)
        .get('/api/purchases')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res).to.have.status(200);
      expect(res.body.data.purchases).to.be.an('array');
    });

    it('should get purchase statistics as admin', async () => {
  // Add some date parameters to avoid validation issues
  const endDate = new Date().toISOString().split('T')[0];
  const startDate = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
  
  const res = await chai.request(app)
    .get(`/api/purchases/statistics?startDate=${startDate}&endDate=${endDate}`)
    .set('Authorization', `Bearer ${adminToken}`);

  expect(res).to.have.status(200);
  expect(res.body.data).to.have.property('salesStats');
  expect(res.body.data).to.have.property('period');
});
  });

  describe('Stats Routes', () => {
    it('should get dashboard stats as admin', async () => {
      const res = await chai.request(app)
        .get('/api/stats/dashboard')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res).to.have.status(200);
      expect(res.body.data).to.have.property('users');
    });

    it('should not get stats as regular user', async () => {
      const res = await chai.request(app)
        .get('/api/stats/dashboard')
        .set('Authorization', `Bearer ${userToken}`);

      expect(res).to.have.status(403);
    });
  });

  describe('Health Routes', () => {
    it('should return health status', async () => {
      const res = await chai.request(app)
        .get('/api/health');

      expect(res).to.have.status(200);
      expect(res.body.data.message).to.equal('Sweet Shop API is healthy');
    });

    it('should return database status', async () => {
      const res = await chai.request(app)
        .get('/api/health/db');

      expect(res).to.have.status(200);
      expect(res.body.data.status).to.equal('connected');
    });

    it('should return API endpoints info', async () => {
      const res = await chai.request(app)
        .get('/api/health/endpoints');

      expect(res).to.have.status(200);
      expect(res.body.data).to.have.property('authentication');
    });
  });
});