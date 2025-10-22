const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');

const PROTO_PATH = path.join(__dirname, 'hotel.proto');

// Load proto file
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const hotelProto = grpc.loadPackageDefinition(packageDefinition).hotel;

// Create client
const client = new hotelProto.HotelService(
  'localhost:50051',
  grpc.credentials.createInsecure()
);

// Pagination parameters
const request = {
  page_number: 1, // page number
  page_size: 2    // number of hotels per page
};

// Call GetAllHotels (streaming)
const call = client.GetAllHotels(request); // <-- use correct RPC name

call.on('data', (hotel) => {
  console.log('Hotel:', hotel);
});

call.on('end', () => {
  console.log('All hotels received.');
});

call.on('error', (err) => {
  console.error('Error:', err);
});
