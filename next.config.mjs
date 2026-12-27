import { createMDX } from 'fumadocs-mdx/next';

const nextConfig = {
	reactStrictMode: true,
	async rewrites() {
		return [
			{
				source: '/docs/:path*.md',
				destination: '/llms.mdx/docs/:path*.md',
			},
			{
				source: '/docs/:path*.txt',
				destination: '/llms.mdx/docs/:path*.txt',
			},
		]
	}
}

const withMDX = createMDX();

export default withMDX(nextConfig)
