const mongoose = require("mongoose");
const supertest = require("supertest");
const app = require("../app");
const api = supertest(app);
const Job = require("../models/jobModel");

const jobs = [
    {
        title: "Helsinki in 5 Days Job",
        type: "Full-Time",
        description: "Discover the charm of Helsinki in 5 days with our expert guides.",
        company: {
            name: "Helsinki Tours Ltd",
            contactEmail: "contact@helsinkitours.com",
            contactPhone: "+358401234567"
        }
    },
    {
        title: "London in 7 Days Job",
        type: "Remote",
        description: "Explore the best of London in 7 days with our expert guides.",
        company: {
            name: "London Explorers Inc",
            contactEmail: "info@londonexplorers.com",
            contactPhone: "+442012345678"
        }
    }
];


describe("job Controller", () => {
    beforeEach(async () => {
        await Job.deleteMany({});
        await Job.insertMany(jobs);
    });

    afterAll(() => {
        mongoose.connection.close();
    });

    // Test GET /api/jobs
    it("should return all jobs as JSON when GET /api/jobs is called", async () => {
        const response = await api
            .get("/api/jobs")
            .expect(200)
            .expect("Content-Type", /application\/json/);

        expect(response.body).toHaveLength(jobs.length);
    });

    // Test POST /api/jobs
    it("should create a new job when POST /api/jobs is called", async () => {
        const newjob = {
            title: "Stockholm in 6 Days Job",
            type: "Part-Time",
            description: "Explore the best of Stockholm in 6 days with our expert guides.",
            company: {
                name: "Stockholm Adventures",
                contactEmail: "hello@stockholmadv.com",
                contactPhone: "+46701234567"
            }
        };


        await api
            .post("/api/jobs")
            .send(newjob)
            .expect(201)
            .expect("Content-Type", /application\/json/);

        const jobsAfterPost = await Job.find({});
        expect(jobsAfterPost).toHaveLength(jobs.length + 1);
        const jobNames = jobsAfterPost.map((job) => job.name);
        expect(jobNames).toContain(newjob.name);
    });

    // Test GET /api/jobs/:id
    it("should return one job by ID when GET /api/jobs/:id is called", async () => {
        const job = await Job.findOne();
        await api
            .get(`/api/jobs/${job._id}`)
            .expect(200)
            .expect("Content-Type", /application\/json/);
    });

    it("should return 404 for a non-existing job ID", async () => {
        const nonExistentId = new mongoose.Types.ObjectId();
        await api.get(`/api/jobs/${nonExistentId}`).expect(404);
    });

    // Test PUT /api/jobs/:id
    it("should update one job with partial data when PUT /api/jobs/:id is called", async () => {
        const job = await Job.findOne();
        const updatedjob = {
        description: "Updated description",
        type: "Remote",
    };

        await api
            .put(`/api/jobs/${job._id}`)
            .send(updatedjob)
            .expect(200)
            .expect("Content-Type", /application\/json/);

        const updatedjobCheck = await Job.findById(job._id);
        expect(updatedjobCheck.info).toBe(updatedjob.info);
        expect(updatedjobCheck.price).toBe(updatedjob.price);
    });

    it("should return 400 for invalid job ID when PUT /api/jobs/:id", async () => {
        const invalidId = "12345";
        await api.put(`/api/jobs/${invalidId}`).send({}).expect(400);
    });

    // Test DELETE /api/jobs/:id
    it("should delete one job by ID when DELETE /api/jobs/:id is called", async () => {
        const job = await Job.findOne();
        await api.delete(`/api/jobs/${job._id}`).expect(204);

        const deletedjobCheck = await Job.findById(job._id);
        expect(deletedjobCheck).toBeNull();
    });

    it("should return 400 for invalid job ID when DELETE /api/jobs/:id", async () => {
        const invalidId = "12345";
        await api.delete(`/api/jobs/${invalidId}`).expect(400);
    });
});
