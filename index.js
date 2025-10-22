const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const fs = require('fs');
const path = require('path');

const PROTO_PATH = path.join(__dirname, 'hotel.proto');
const HOTELS_PATH = path.join(__dirname, 'hotels.json');

// Load proto
const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});
const hotelProto = grpc.loadPackageDefinition(packageDefinition).hotel;

// Load hotel data //
const hotels = JSON.parse(fs.readFileSync(HOTELS_PATH, 'utf8'));

// Create gRPC server
const server = new grpc.Server();

server.addService(hotelProto.HotelService.service, {
  GetAllHotels: (call) => {
    const { page_number, page_size } = call.request;

    // Calculate pagination
    const start = (page_number - 1) * page_size;
    const end = start + page_size;

    const paginatedHotels = hotels.slice(start, end);
    const total_count = hotels.length;
    const has_more = end < total_count;

    // ✅ Create properly structured response
    const response = {
      hotels: paginatedHotels.map((hotel) => ({
        giata_id: hotel.giata_id,
        hotel_name: hotel.hotel_name,
        country: hotel.country,
        city: hotel.city,
        star_rating: hotel.star_rating,
        amenities: hotel.amenities,
      })),
      total_count,
      has_more,
    };

    // Send the response as a single stream message
    call.write(response);
    call.end();
  },
});

// Start server
const PORT = '50051';
server.bindAsync(
  `0.0.0.0:50051`,  // Already correct
  grpc.ServerCredentials.createInsecure(),
  () => {
    console.log(`gRPC server running at http://0.0.0.0:50051`);
    server.start();
  }
);

