import unittest

from update_gitops_image_refs import API_IMAGE, WEB_IMAGE, update_manifest_text


API_DIGEST = "sha256:" + "a" * 64
WEB_DIGEST = "sha256:" + "b" * 64


class UpdateGitOpsImageRefsTests(unittest.TestCase):
    def setUp(self):
        self.manifest = (
            "apiVersion: kustomize.config.k8s.io/v1beta1\n"
            "kind: Kustomization\n"
            "images:\n"
            f"  - name: {API_IMAGE}\n"
            "    newTag: pending\n"
            f"  - name: {WEB_IMAGE}\n"
            "    newTag: pending\n"
        )

    def test_adds_tags_and_digests_for_both_images(self):
        updated = update_manifest_text(self.manifest, "a1b2c3d", API_DIGEST, WEB_DIGEST)

        self.assertIn(f"  - name: {API_IMAGE}\n    newTag: a1b2c3d\n    digest: {API_DIGEST}\n", updated)
        self.assertIn(f"  - name: {WEB_IMAGE}\n    newTag: a1b2c3d\n    digest: {WEB_DIGEST}\n", updated)
        self.assertTrue(updated.endswith("\n"))

    def test_updates_existing_digests_without_adding_duplicates(self):
        manifest = self.manifest.replace(
            f"  - name: {API_IMAGE}\n    newTag: pending\n",
            f"  - name: {API_IMAGE}\n    newTag: pending\n    digest: {API_DIGEST}\n",
        ).replace(
            f"  - name: {WEB_IMAGE}\n    newTag: pending\n",
            f"  - name: {WEB_IMAGE}\n    newTag: pending\n    digest: {WEB_DIGEST}\n",
        )

        updated = update_manifest_text(manifest, "0123456789abcdef", WEB_DIGEST, API_DIGEST)

        self.assertEqual(updated.count("    digest:"), 2)
        self.assertIn(f"newTag: 0123456789abcdef\n    digest: {WEB_DIGEST}", updated)
        self.assertIn(f"newTag: 0123456789abcdef\n    digest: {API_DIGEST}", updated)

    def test_rejects_invalid_tag(self):
        with self.assertRaises(ValueError):
            update_manifest_text(self.manifest, "not-a-sha", API_DIGEST, WEB_DIGEST)

    def test_rejects_invalid_digest(self):
        with self.assertRaises(ValueError):
            update_manifest_text(self.manifest, "a1b2c3d", "sha256:short", WEB_DIGEST)

    def test_rejects_missing_image_entry(self):
        manifest = self.manifest.replace(f"  - name: {WEB_IMAGE}\n", "  - name: unexpected-image\n")

        with self.assertRaises(ValueError):
            update_manifest_text(manifest, "a1b2c3d", API_DIGEST, WEB_DIGEST)


if __name__ == "__main__":
    unittest.main()
