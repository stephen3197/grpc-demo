const express = require('express');
const bodyParser = require('body-parser');
const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, 'hotel.proto');

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const hotelProto = grpc.loadPackageDefinition(packageDefinition).hotel;

const client = new hotelProto.HotelService(
  '127.0.0.1:50051',   // Force IPv4
  grpc.credentials.createInsecure()
);



const app = express();
app.use(bodyParser.json());

// REST endpoint for hotels
app.get('/getAllHotels', (req, res) => {
  const page_number = parseInt(req.query.page_number) || 1;
  const page_size = parseInt(req.query.page_size) || 10;

  const call = client.GetAllHotels({ page_number, page_size });

  let data = [];

  call.on('data', (hotelResponse) => {
    data.push(hotelResponse);
  });

  call.on('end', () => {
    res.json(data[0]); // the streaming API sends one object with hotels, total_count, has_more
  });

  call.on('error', (err) => {
    res.status(500).json({ error: err.message });
  });
});

// Start REST server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`REST wrapper running at http://localhost:${PORT}`);
});
