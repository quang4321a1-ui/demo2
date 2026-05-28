import 'reflect-metadata';
import { PrismaClient, Resource, } from '@prisma/client';
import * as bcrypt from 'bcrypt';

enum Action {
  CREATE = 'CREATE',
  SHOW = 'SHOW',
  READ = 'READ',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE'
}

const prisma = new PrismaClient();

async function main() {

    let adminRole = await prisma.role.findFirst({
        where: { name: "ADMIN" }
    });

    if (!adminRole) {
        adminRole = await prisma.role.create({
            data: {
                name: "ADMIN",
                permissions: {
                    create: [
                    {
                      resource: Resource.USERS, 
                      actions: [Action.CREATE, Action.SHOW, Action.READ, Action.UPDATE, Action.DELETE]
                    },
                    {
                      resource: Resource.TASKS, 
                      actions: [Action.CREATE, Action.SHOW, Action.READ, Action.UPDATE, Action.DELETE]
                    }
                  ],
                },
            },
        })
    }

    let simpleUserRole = await prisma.role.findFirst({
        where: { name: "USER" }
    });

    if (!simpleUserRole) {
        simpleUserRole = await prisma.role.create({
            data: {
                name: "USER",
                permissions: {
                    create: [
                    {
                      resource: Resource.USERS, 
                      actions: [Action.CREATE, Action.SHOW, Action.READ]
                    },
                    {
                      resource: Resource.TASKS, 
                      actions: [Action.CREATE, Action.SHOW, Action.READ]
                    },
                  ],
                },
            },
        })
    }

    const adminEmail = "admin@demo.com";
    let adminUser = await prisma.user.findUnique({
        where: { email: adminEmail }
    });

    if (!adminUser) {
        // Mật khẩu login sẽ là: Admin@123
        const hashedPassword = await bcrypt.hash('Admin@123', 10);
        
        adminUser = await prisma.user.create({
            data: {
                email: adminEmail,
                name: 'System Admin',
                password: hashedPassword,
                roleId: adminRole.id, // Gán trực tiếp vào ID của Admin Role vừa check/tạo ở trên
            }
        });
        console.log('Tạo tài khoản Admin mặc định thành công!');
    }
    
    await prisma.category.upsert({
        where: { name: 'Công nghệ' },
        update: {},
        create: { name: 'Công nghệ' },
    });

    await prisma.category.upsert({
        where: { name: 'Đời sống' },
        update: {},
        create: { name: 'Đời sống' },
    });

  console.log('Database seeded successfully!');
  console.log(adminRole);
  console.log(simpleUserRole);
}

main()
  .then(async () => {
    await prisma.$disconnect()
  })
  .catch(async (e) => {
    console.error(e)
    await prisma.$disconnect()
    process.exit(1)
  })
