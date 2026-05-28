-- AlterTable
ALTER TABLE `permission` MODIFY `resource` ENUM('USERS', 'TASKS', 'ROLES') NOT NULL;
