# Business rules
Use Europe/Bucharest calendar dates for expiration and UTC instants for timestamps.
Full-to-full consumption: sum liters after the starting full fill, including partial fills and the ending full fill, divided by positive odometer distance times 100. No result with insufficient valid data.
Fuel cost: liters times unit price with explicit rounding to bani. Linked fuel/service expenses have one unique source and update atomically.
Range requires a user estimate of fuel level, known tank capacity and valid average consumption. Never treat it as telemetry. Relative fluid MIN/MAX observations do not imply quantities.
Maintenance due at earliest configured mileage or date; do not invent intervals. Corrected odometer history requires recalculation and validation.
Document days = expiry calendar date minus Bucharest current calendar date; zero means expires today. Budgets use eligible expenses only. Missing values and zero denominators yield unknown, never misleading zero.
