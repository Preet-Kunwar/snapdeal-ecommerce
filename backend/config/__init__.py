"""
Configure PyMySQL as the MySQLdb driver so Django can connect to MySQL
without requiring native C build tools on Windows.
"""
import pymysql

pymysql.version_info = (2, 2, 7, "final", 0)
pymysql.install_as_MySQLdb()
