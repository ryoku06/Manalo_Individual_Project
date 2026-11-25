-- =====================================================
-- MINDORO FEATURES - SQL MIGRATION SCRIPT
-- Run this directly in phpMyAdmin or MySQL client
-- =====================================================

USE fruit_crop_management;

-- =====================================================
-- 1. ADD MINDORO FEATURES TO FARMS TABLE
-- =====================================================

-- Location details
ALTER TABLE `farms` 
ADD COLUMN `municipality` VARCHAR(255) NULL AFTER `address`,
ADD COLUMN `barangay` VARCHAR(255) NULL AFTER `municipality`,
ADD COLUMN `nearest_town` VARCHAR(255) NULL AFTER `barangay`,
ADD COLUMN `distance_from_main_road_km` DECIMAL(5,2) NULL AFTER `nearest_town`;

-- Contact details (Mindoro context)
ALTER TABLE `farms`
ADD COLUMN `alternative_contact_number` VARCHAR(255) NULL AFTER `contact_number`,
ADD COLUMN `contact_person_name` VARCHAR(255) NULL AFTER `alternative_contact_number`,
ADD COLUMN `available_hours` VARCHAR(255) DEFAULT '8:00 AM - 5:00 PM' AFTER `contact_person_name`,
ADD COLUMN `facebook_page` VARCHAR(255) NULL AFTER `available_hours`,
ADD COLUMN `viber_number` VARCHAR(255) NULL AFTER `facebook_page`;

-- Directions and landmarks
ALTER TABLE `farms`
ADD COLUMN `detailed_directions` TEXT NULL AFTER `description`,
ADD COLUMN `landmarks` TEXT NULL AFTER `detailed_directions`,
ADD COLUMN `waze_link` VARCHAR(255) NULL AFTER `landmarks`,
ADD COLUMN `google_maps_link` VARCHAR(255) NULL AFTER `waze_link`;

-- Farm accessibility
ALTER TABLE `farms`
ADD COLUMN `road_condition` VARCHAR(255) DEFAULT 'Paved' AFTER `google_maps_link`,
ADD COLUMN `accessible_by_car` TINYINT(1) DEFAULT 1 AFTER `road_condition`,
ADD COLUMN `accessible_by_motorcycle` TINYINT(1) DEFAULT 1 AFTER `accessible_by_car`,
ADD COLUMN `accessible_by_truck` TINYINT(1) DEFAULT 0 AFTER `accessible_by_motorcycle`,
ADD COLUMN `four_wheel_drive_needed` TINYINT(1) DEFAULT 0 AFTER `accessible_by_truck`;

-- Farm facilities
ALTER TABLE `farms`
ADD COLUMN `parking_info` TEXT NULL AFTER `four_wheel_drive_needed`,
ADD COLUMN `has_loading_assistance` TINYINT(1) DEFAULT 0 AFTER `parking_info`,
ADD COLUMN `farm_entrance_photo` TEXT NULL AFTER `has_loading_assistance`;

-- Operating info
ALTER TABLE `farms`
ADD COLUMN `farm_rules` TEXT NULL AFTER `farm_entrance_photo`,
ADD COLUMN `what_to_bring` TEXT DEFAULT 'Containers, sacks for packaging' AFTER `farm_rules`,
ADD COLUMN `payment_methods` VARCHAR(255) DEFAULT 'Cash' AFTER `what_to_bring`;

-- =====================================================
-- 2. ADD MINDORO FEATURES TO CROPS TABLE
-- =====================================================

-- Link to farm
ALTER TABLE `crops`
ADD COLUMN `farm_id` BIGINT UNSIGNED NULL AFTER `id`,
ADD CONSTRAINT `crops_farm_id_foreign` FOREIGN KEY (`farm_id`) REFERENCES `farms`(`id`) ON DELETE CASCADE;

-- Pricing and units (Mindoro local standards)
ALTER TABLE `crops`
ADD COLUMN `price_per_kilo` DECIMAL(8,2) NULL AFTER `quantity`,
ADD COLUMN `price_per_sako` DECIMAL(8,2) NULL AFTER `price_per_kilo`,
ADD COLUMN `price_per_kaing` DECIMAL(8,2) NULL AFTER `price_per_sako`,
ADD COLUMN `kilos_per_sako` INT DEFAULT 50 AFTER `price_per_kaing`,
ADD COLUMN `kilos_per_kaing` INT DEFAULT 10 AFTER `kilos_per_sako`;

-- Minimum order
ALTER TABLE `crops`
ADD COLUMN `minimum_order` VARCHAR(255) DEFAULT '1 sako' AFTER `kilos_per_kaing`,
ADD COLUMN `minimum_order_quantity` INT DEFAULT 1 AFTER `minimum_order`;

-- Availability
ALTER TABLE `crops`
ADD COLUMN `available_quantity` INT DEFAULT 0 AFTER `quantity`,
ADD COLUMN `reserved_quantity` INT DEFAULT 0 AFTER `available_quantity`;

-- Seasonal info
ALTER TABLE `crops`
ADD COLUMN `season` VARCHAR(255) NULL AFTER `status`,
ADD COLUMN `next_harvest_date` DATE NULL AFTER `expected_harvest_date`,
ADD COLUMN `affected_by_weather` TINYINT(1) DEFAULT 0 AFTER `season`,
ADD COLUMN `weather_delay_notes` TEXT NULL AFTER `affected_by_weather`;

-- Quality and packaging
ALTER TABLE `crops`
ADD COLUMN `grade` VARCHAR(255) NULL AFTER `crop_variety`,
ADD COLUMN `crop_photos` TEXT NULL AFTER `location`,
ADD COLUMN `own_container_required` TINYINT(1) DEFAULT 0 AFTER `minimum_order_quantity`,
ADD COLUMN `packaging_notes` TEXT NULL AFTER `own_container_required`;

-- =====================================================
-- 3. ADD MINDORO FEATURES TO RESERVATIONS TABLE
-- =====================================================

-- Communication preferences
ALTER TABLE `reservations`
ADD COLUMN `buyer_contact_method` VARCHAR(255) DEFAULT 'SMS' AFTER `contact_number`,
ADD COLUMN `buyer_alternative_contact` VARCHAR(255) NULL AFTER `buyer_contact_method`,
ADD COLUMN `buyer_facebook` VARCHAR(255) NULL AFTER `buyer_alternative_contact`,
ADD COLUMN `buyer_viber` VARCHAR(255) NULL AFTER `buyer_facebook`,
ADD COLUMN `best_time_to_contact` VARCHAR(255) DEFAULT 'Anytime' AFTER `buyer_viber`;

-- Order details (local units)
ALTER TABLE `reservations`
ADD COLUMN `order_unit` VARCHAR(255) DEFAULT 'sako' AFTER `quantity`,
ADD COLUMN `quantity_in_kilos` INT NULL AFTER `order_unit`;

-- Pickup details
ALTER TABLE `reservations`
ADD COLUMN `pickup_time` TIME NULL AFTER `pickup_date`,
ADD COLUMN `pickup_time_slot` VARCHAR(255) NULL AFTER `pickup_time`,
ADD COLUMN `vehicle_type` VARCHAR(255) NULL AFTER `pickup_time_slot`,
ADD COLUMN `vehicle_plate_number` VARCHAR(255) NULL AFTER `vehicle_type`,
ADD COLUMN `number_of_helpers` INT DEFAULT 0 AFTER `vehicle_plate_number`;

-- Confirmation
ALTER TABLE `reservations`
ADD COLUMN `confirmation_code` VARCHAR(255) NULL UNIQUE AFTER `id`,
ADD COLUMN `sms_sent` TINYINT(1) DEFAULT 0 AFTER `confirmation_code`,
ADD COLUMN `sms_sent_at` TIMESTAMP NULL AFTER `sms_sent`,
ADD COLUMN `reminder_sent` TINYINT(1) DEFAULT 0 AFTER `sms_sent_at`,
ADD COLUMN `reminder_sent_at` TIMESTAMP NULL AFTER `reminder_sent`;

-- Check-in status
ALTER TABLE `reservations`
ADD COLUMN `checkin_status` VARCHAR(255) DEFAULT 'pending' AFTER `status`,
ADD COLUMN `arrived_at` TIMESTAMP NULL AFTER `checkin_status`,
ADD COLUMN `completed_at` TIMESTAMP NULL AFTER `arrived_at`;

-- Municipality/location
ALTER TABLE `reservations`
ADD COLUMN `buyer_municipality` VARCHAR(255) NULL AFTER `buyer_name`,
ADD COLUMN `buyer_barangay` VARCHAR(255) NULL AFTER `buyer_municipality`;

-- =====================================================
-- VERIFICATION QUERIES
-- =====================================================

-- Check if columns were added successfully
SELECT 'Farms table columns:' AS info;
SHOW COLUMNS FROM farms;

SELECT 'Crops table columns:' AS info;
SHOW COLUMNS FROM crops;

SELECT 'Reservations table columns:' AS info;
SHOW COLUMNS FROM reservations;

-- =====================================================
-- DONE! All Mindoro features added successfully
-- =====================================================
