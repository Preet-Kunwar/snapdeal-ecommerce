-- Grant privileges so Django's test runner can create and drop test_ecommerce_db
GRANT ALL PRIVILEGES ON *.* TO 'ecommerce_user'@'%' WITH GRANT OPTION;
FLUSH PRIVILEGES;
